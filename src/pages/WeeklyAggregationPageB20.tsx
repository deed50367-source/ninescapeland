import { useLocation } from 'react-router-dom';
import WeeklyAggregationPageB18 from './WeeklyAggregationPageB18';
import { b20Content, B20_DATE, type B20Slug } from '@/config/weeklyAggregationB20Registry';
import { b20Media } from '@/config/weeklyAggregationB20Media';

export default function WeeklyAggregationPageB20({ slug }: { slug: B20Slug }) {
  const { pathname } = useLocation();
  return <WeeklyAggregationPageB18 slug={slug} batch={{ content: b20Content(pathname), media: b20Media, date: B20_DATE }} />;
}
