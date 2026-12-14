import {
    BadgeType,
    CalcInput,
    EvaluatedRoute,
    RouteItem,
} from '@/types/transport';

/**
 * 計算單一路線的真實時間、總花費與行李限制
 */
function evaluateSingleRoute(
    route: RouteItem,
    input: CalcInput
): Omit<EvaluatedRoute, 'badges' | 'savingsVsTrain'> {
    const totalPax = Math.max(1, input.adults + input.children);
    const { adults, children, luggage } = input;

    // 1. 計算行李帶來的額外轉乘懲罰時間
    // 規則：非包車、需要轉乘（transfers > 0），且行李數大於人數時，每次轉乘多加 10 分鐘拖行李時間
    let luggagePenaltyMins = 0;
    if (!route.is_charter && route.transfers > 0 && luggage > totalPax) {
        luggagePenaltyMins = route.transfers * 10;
    }

    const totalMins = route.ride_mins + route.buffer_mins + luggagePenaltyMins;

    // 2. 計算總車資與所需車輛數
    let totalFare = 0;
    let vehiclesNeeded = 1;
    let luggageWarning: string | null = null;

    if (route.is_charter) {
        // 包車邏輯：同時受限於「最大載客數」與「最大行李數」，取較大值決定要叫幾台車
        const carsForPax = Math.ceil(totalPax / Math.max(1, route.max_pax));
        const carsForLuggage =
            luggage > 0 ? Math.ceil(luggage / Math.max(1, route.max_luggage)) : 1;

        vehiclesNeeded = Math.max(1, carsForPax, carsForLuggage);
        totalFare = vehiclesNeeded * route.adult_fare;

        if (vehiclesNeeded > 1) {
            luggageWarning = `人數或行李超過單車上限，已自動為您計算 ${vehiclesNeeded} 台專車費用`;
        }
    } else {
        // 大眾運輸邏輯：按人頭計費
        totalFare = adults * route.adult_fare + children * route.child_fare;

        // 檢查單人行李上限（例如 TYO-NRT 低價巴士限制每人僅能托運 1 件大行李）
        const maxAllowedLuggage = totalPax * route.max_luggage;
        if (luggage > maxAllowedLuggage) {
            luggageWarning = `此交通工具限制每人最多 ${route.max_luggage} 件大行李（上限 ${maxAllowedLuggage} 件），超出可能無法上車`;
        }
    }

    const perPersonFare = Math.round(totalFare / totalPax);

    return {
        ...route,
        totalMins,
        luggagePenaltyMins,
        totalFare,
        perPersonFare,
        vehiclesNeeded,
        luggageWarning,
    };
}

/**
 * 主計算函數：評估所有選項、貼上動態推薦標籤並排序
 */
export function calculateRoutes(
    routes: RouteItem[],
    input: CalcInput
): EvaluatedRoute[] {
    if (!routes || routes.length === 0) return [];

    const evaluated = routes.map((r) => evaluateSingleRoute(r, input));

    // 找出基準值以貼上推薦標籤
    const validRoutes = evaluated.filter((r) => !r.luggageWarning || r.is_charter);
    const pool = validRoutes.length > 0 ? validRoutes : evaluated;

    const minMins = Math.min(...pool.map((r) => r.totalMins));
    const minFare = Math.min(...pool.map((r) => r.totalFare));

    // 找出對號座機場快線（如 N'EX 或 Skyliner，非包車且成人票價 >= 2500）作為包車比較基準
    const expressTrains = evaluated.filter(
        (r) => !r.is_charter && r.adult_fare >= 2500
    );
    const expressBaseline =
        expressTrains.length > 0
            ? Math.min(...expressTrains.map((r) => r.totalFare))
            : null;

    const withBadges: EvaluatedRoute[] = evaluated.map((item) => {
        const badges: BadgeType[] = [];
        let savingsVsTrain = 0;

        if (item.totalMins === minMins) {
            badges.push('FASTEST');
        }

        if (item.totalFare === minFare) {
            badges.push('CHEAPEST');
        }

        // 帶多件行李（>= 2 件）且無轉乘、行李友善度滿分
        if (input.luggage >= 2 && item.transfers === 0 && item.luggage_score === 5) {
            badges.push('LUGGAGE_BEST');
        }

        // 核心商業亮點：包車總價 <= 對號機場快線總價（多人分攤黃金交叉點）
        if (
            item.is_charter &&
            expressBaseline !== null &&
            item.totalFare <= expressBaseline
        ) {
            badges.push('CHARTER_BEATS_TRAIN');
            savingsVsTrain = expressBaseline - item.totalFare;
        }

        return {
            ...item,
            badges,
            savingsVsTrain,
        };
    });

    // 排序邏輯
    const sortBy = input.sortBy || 'recommended';
    return withBadges.sort((a, b) => {
        if (sortBy === 'cheapest') {
            return a.totalFare - b.totalFare;
        }
        if (sortBy === 'fastest') {
            return a.totalMins - b.totalMins;
        }

        // 預設綜合推薦排序：有行李警告的排後面，其餘依「標籤數量 + 綜合性價比」排序
        if (a.luggageWarning && !b.luggageWarning) return 1;
        if (!a.luggageWarning && b.luggageWarning) return -1;

        // 若包車已經平過電車，優先置頂曝光（提高聯盟點擊率）
        const aCharterWin = a.badges.includes('CHARTER_BEATS_TRAIN') ? 1 : 0;
        const bCharterWin = b.badges.includes('CHARTER_BEATS_TRAIN') ? 1 : 0;
        if (aCharterWin !== bCharterWin) return bCharterWin - aCharterWin;

        return b.badges.length - a.badges.length || a.totalMins - b.totalMins;
    });
}