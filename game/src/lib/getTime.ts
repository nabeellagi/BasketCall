export type TimeOfDay = "morning" | "afternoon" | "night";

const MORNING_START_HOUR: number =  5;
const AFTERNOON_START_HOUR: number = 12;
const NIGHT_START_HOUR:number = 18;

// Return either morning, afternoon or night
export const getTime = (date: Date = new Date()): TimeOfDay => {
    const hours = date.getHours();

    if (hours >= MORNING_START_HOUR && hours < AFTERNOON_START_HOUR) return "morning";
    if (hours >= AFTERNOON_START_HOUR && hours < NIGHT_START_HOUR) return "afternoon";
    return "night";
}