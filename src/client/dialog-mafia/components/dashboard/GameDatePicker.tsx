import React from 'react';
import {
  DatePicker as HeroDatePicker,
  DatePickerProps as HeroDatePickerProps,
} from '@heroui/react';
import {
  CalendarDate,
  CalendarDateTime,
  DateValue,
  ZonedDateTime,
} from '@internationalized/date';
import { I18nProvider } from '@react-aria/i18n';
import { DateWithGamesMetadata } from '../../data/GameWithPlayers';

interface CustomDatePickerProps
  extends Omit<HeroDatePickerProps<DateValue>, 'onChange'> {
  availableDates: DateWithGamesMetadata[];
  onChange: (date: Date | null) => void;
}

const DatePicker: React.FC<CustomDatePickerProps> = ({
  availableDates,
  onChange,
  ...props
}) => {
  const isDateUnavailable = (date: DateValue) => {
    const dateString = date.toDate('UTC').toISOString().split('T')[0];
    return !availableDates.some((d) => d.date === dateString);
  };

  const handleChange = (
    date: CalendarDate | CalendarDateTime | ZonedDateTime | null
  ) => {
    if (date) {
      onChange(date.toDate('UTC'));
    } else {
      onChange(null);
    }
  };
  return (
    <I18nProvider locale="uk-UA">
      <HeroDatePicker
        {...props}
        isDateUnavailable={isDateUnavailable}
        onChange={handleChange}
        showMonthAndYearPickers
      />
    </I18nProvider>
  );
};

export default DatePicker;
