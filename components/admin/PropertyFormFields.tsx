'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/image-upload';
import { LISTING_TYPES, PURPOSE_TYPES } from '@/lib/constants/admin';
import type { PropertyFormData } from '@/types/admin';

interface PropertyFormFieldsProps {
  form: PropertyFormData;
  setForm: (f: PropertyFormData) => void;
  showOwner?: boolean;
}

/** Reusable form fields for adding/editing a property in the admin dashboard. */
export function PropertyFormFields({ form, setForm, showOwner = false }: PropertyFormFieldsProps) {
  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-2">
        <Label>Property Title *</Label>
        <Input
          placeholder="e.g. 3BHK Villa in Ranchi"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Location *</Label>
          <Input
            placeholder="City, State"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Price (INR) *</Label>
          <Input
            type="number"
            placeholder="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="flex flex-col gap-2">
          <Label>Beds</Label>
          <Input
            type="number"
            placeholder="0"
            value={form.beds}
            onChange={(e) => setForm({ ...form, beds: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Baths</Label>
          <Input
            type="number"
            placeholder="0"
            value={form.baths}
            onChange={(e) => setForm({ ...form, baths: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Area (sq ft)</Label>
          <Input
            type="number"
            placeholder="0"
            value={form.area}
            onChange={(e) => setForm({ ...form, area: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Listing Type *</Label>
          <Select value={form.listingType} onValueChange={(v) => setForm({ ...form, listingType: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {LISTING_TYPES.map((t) => (
                <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Purpose *</Label>
          <Select value={form.purpose} onValueChange={(v) => setForm({ ...form, purpose: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PURPOSE_TYPES.map((t) => (
                <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {showOwner && (
          <div className="flex flex-col gap-2">
            <Label>Owner ID (optional)</Label>
            <Input
              placeholder="Leave blank for admin"
              value={form.ownerId}
              onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
            />
          </div>
        )}
      </div>
      <ImageUpload
        value={form.imageUrl}
        onChange={(url) => setForm({ ...form, imageUrl: url })}
        folder="properties"
      />
      <div className="flex flex-col gap-2">
        <Label>Description</Label>
        <Textarea
          placeholder="Describe the property..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
        />
      </div>
    </div>
  );
}
