import { useLocation } from 'react-router-dom';
import WeeklyAggregationPageB18 from './WeeklyAggregationPageB18';
import { b19Content, B19_DATE, type B19Slug } from '@/config/weeklyAggregationB19Registry';
import { b19Media } from '@/config/weeklyAggregationB19Media';

export default function WeeklyAggregationPageB19({ slug }: { slug: B19Slug }) {
  const { pathname } = useLocation();
  return <WeeklyAggregationPageB18 slug={slug} batch={{ content: b19Content(pathname), media: b19Media, date: B19_DATE }} />;
}
