'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import agentService from '@/services/agentService';

export function ListingCardActions({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this listing?')) {
      setIsDeleting(true);
      try {
        await agentService.deleteListing(listingId);
        router.refresh();
      } catch (error) {
        console.error('Failed to delete listing:', error);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="flex gap-2 mt-2">
      <Link href={`/dashboard/agent/listings/${listingId}`} className="flex-1">
        <Button variant="outline" size="sm" className="w-full gap-1">
          <Edit className="h-3 w-3" />
          Edit
        </Button>
      </Link>
      <Button
        variant="ghost"
        size="sm"
        disabled={isDeleting}
        onClick={handleDelete}
        className="text-destructive hover:text-destructive"
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  );
}
