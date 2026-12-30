import type { DateMessages } from './types.js';

const english: DateMessages = {
  previous: 'Previous month',
  next: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Previous years',
  nextYears: 'Next years',
  month: 'Month',
  year: 'Year',
  close: 'Close',
  clear: 'Clear',
  apply: 'Apply',
  custom: 'Custom',
  today: 'Today',
  yesterday: 'Yesterday',
  thisWeek: 'This week',
  lastWeek: 'Last week',
  thisMonth: 'This month',
  lastMonth: 'Last month',
  thisYear: 'This year',
  chooseDate: 'Choose a date',
  chooseRange: 'Choose a range',
  chooseEnd: 'Choose an end date',
  separator: ' – ',
};

const vietnamese: DateMessages = {
  previous: 'Xem tháng trước',
  next: 'Xem tháng sau',
  previousYear: 'Năm trước',
  nextYear: 'Năm sau',
  previousYears: 'Các năm trước',
  nextYears: 'Các năm sau',
  month: 'Tháng',
  year: 'Năm',
  close: 'Đóng',
  clear: 'Xoá',
  apply: 'Áp dụng',
  custom: 'Tuỳ chỉnh',
  today: 'Hôm nay',
  yesterday: 'Hôm qua',
  thisWeek: 'Tuần này',
  lastWeek: 'Tuần trước',
  thisMonth: 'Tháng này',
  lastMonth: 'Tháng trước',
  thisYear: 'Năm nay',
  chooseDate: 'Chọn ngày',
  chooseRange: 'Chọn khoảng ngày',
  chooseEnd: 'Chọn ngày kết thúc',
  separator: ' – ',
};

export function getMessages(locale: string, overrides?: Partial<DateMessages>) {
  return { ...(/^vi(-|$)/i.test(locale) ? vietnamese : english), ...overrides };
}
