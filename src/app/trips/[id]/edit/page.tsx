import { notFound } from 'next/navigation';
import TripForm from '@/components/TripForm';
import { getTrip } from '@/lib/trips';

export default async function EditTrip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const trip = await getTrip(id);
  if (!trip) notFound();
  return <TripForm trip={trip} />;
}
