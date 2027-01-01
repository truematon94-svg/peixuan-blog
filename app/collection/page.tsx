import { getCollections } from '@/lib/data';
import CollectionCard from '@/components/CollectionCard';

export const dynamic = 'force-dynamic';

export default async function CollectionPage() {
  const items = await getCollections('book');
  return <CollectionCard items={items} />;
}
