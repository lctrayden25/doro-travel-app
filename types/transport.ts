export interface RouteItem {
    route_id: string;
    origin: string;
    dest: string;
    mode_name: string;
    ride_mins: number;
    buffer_mins: number;
    transfers: number;
    adult_fare: number;
    child_fare: number;
    is_charter: boolean;
    max_pax: number;
    max_luggage: number;
    luggage_score: number;
    notes: string;
    affiliate_url: string;
    fare_source?: string;
    fare_checked_on?: string;
}

export interface CalcInput {
    adults: number;
    children: number;
    luggage: number;
    sortBy?: 'recommended' | 'cheapest' | 'fastest';
}

export type BadgeType =
    | 'FASTEST'
    | 'CHEAPEST'
    | 'LUGGAGE_BEST'
    | 'CHARTER_BEATS_TRAIN';

export interface EvaluatedRoute extends RouteItem {
    totalMins: number;          // 門到門真實總耗時（分鐘）
    luggagePenaltyMins: number; // 行李過多導致的額外轉乘拖延（分鐘）
    totalFare: number;          // 總花費（JPY）
    perPersonFare: number;      // 每人平均花費（JPY）
    vehiclesNeeded: number;     // 需要車輛數（大眾運輸固定為 1，包車依人數/行李計算）
    luggageWarning: string | null; // 行李超額警告（例如低價巴士限 1 件行李）
    badges: BadgeType[];        // 動態生成的推薦標籤
    savingsVsTrain: number;     // 若為包車且平過電車，顯示省下多少日圓
}