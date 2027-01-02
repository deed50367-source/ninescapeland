import { useLocation } from 'react-router-dom';
import WeeklyAggregationPageB18 from './WeeklyAggregationPageB18';
import { b21Content, B21_DATE, type B21Slug } from '@/config/weeklyAggregationB21Registry';
import { b21Media } from '@/config/weeklyAggregationB21Media';

export default function WeeklyAggregationPageB21({ slug }: { slug: B21Slug }) {
  const { pathname } = useLocation();
  return <WeeklyAggregationPageB18 slug={slug} batch={{ content: b21Content(pathname), media: b21Media, date: B21_DATE }} />;
}
