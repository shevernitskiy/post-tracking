export type TrackingHistoryRecord = {
  index: number;
  place: string;
  operation_type: string;
  operation_desc: string;
  datetime: Date;
};

export type TrackingHistory = {
  last_operation: string;
  duration: number;
  history: TrackingHistoryRecord[];
};

export type PostTrackingOptions = {
  language: "RUS" | "ENG";
};
