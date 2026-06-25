'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, UploadCloud, X } from 'lucide-react';

interface PropertyFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property?: any; // If provided, edit mode. If not, create mode.
  onSuccess: () => void;
}

export function PropertyFormModal({ open, onOpenChange, property, onSuccess }: PropertyFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    price: '',
    listingType: 'apartment',
    purpose: 'sale',
    beds: '',
    baths: '',
    area: '',
    description: '',
    imageUrl: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (open) {
      if (property) {
        setFormData({
          title: property.title || '',
          location: property.location || '',
          price: property.price?.toString() || '',
          listingType: property.listingType || 'apartment',
          purpose: property.purpose || 'sale',
          beds: property.beds?.toString() || '',
          baths: property.baths?.toString() || '',
          area: property.area?.toString() || '',
          description: property.description || '',
          imageUrl: property.imageUrl || '',
        });
        setImageFile(null);
      } else {
        setFormData({
          title: '',
          location: '',
          price: '',
          listingType: 'apartment',
          purpose: 'sale',
          beds: '',
          baths: '',
          area: '',
          description: '',
          imageUrl: '',
        });
        setImageFile(null);
      }
    }
  }, [open, property]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      setImageFile(file);
      // Create a temporary preview URL
      setFormData(prev => ({ ...prev, imageUrl: URL.createObjectURL(file) }));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setFormData(prev => ({ ...prev, imageUrl: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.location || !formData.price || !formData.listingType || !formData.purpose) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      let finalImageUrl = formData.imageUrl;

      // Upload image first if a new file is selected
      if (imageFile) {
        setUploadingImage(true);
        const imgFormData = new FormData();
        imgFormData.append('file', imageFile);
        
        const uploadRes = await fetch('/api/v1/upload', {
          method: 'POST',
          body: imgFormData,
          // Do not set Content-Type header, let browser set it with boundary
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
          }
        });
        
        const uploadData = await uploadRes.json();
        setUploadingImage(false);
        
        if (!uploadRes.ok || !uploadData.success) {
          throw new Error(uploadData.message || 'Failed to upload image');
        }
        finalImageUrl = uploadData.url;
      }

      const url = '/api/v1/admin/properties';
      const method = property ? 'PUT' : 'POST';
      const payload = property ? { ...formData, id: property.id, imageUrl: finalImageUrl } : { ...formData, imageUrl: finalImageUrl };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save property');
      }

      toast.success(`Property ${property ? 'updated' : 'created'} successfully`);
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'An error occurred');
      setUploadingImage(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{property ? 'Edit Property' : 'Add New Property'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Property Title *</Label>
              <Input id="title" name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Luxury Villa in South Delhi" required />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input id="location" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. South Delhi" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (₹) *</Label>
              <Input id="price" name="price" type="number" value={formData.price} onChange={handleChange} placeholder="e.g. 5000000" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="area">Area (sq.ft)</Label>
              <Input id="area" name="area" type="number" value={formData.area} onChange={handleChange} placeholder="e.g. 1500" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="listingType">Property Type *</Label>
              <Select value={formData.listingType} onValueChange={(val) => handleSelectChange('listingType', val)}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                  <SelectItem value="plot">Plot</SelectItem>
                  <SelectItem value="land">Land</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose *</Label>
              <Select value={formData.purpose} onValueChange={(val) => handleSelectChange('purpose', val)}>
                <SelectTrigger><SelectValue placeholder="Select purpose" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="lease">Lease</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="beds">Bedrooms</Label>
              <Input id="beds" name="beds" type="number" value={formData.beds} onChange={handleChange} placeholder="e.g. 3" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="baths">Bathrooms</Label>
              <Input id="baths" name="baths" type="number" value={formData.baths} onChange={handleChange} placeholder="e.g. 2" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" value={formData.description} onChange={handleChange} placeholder="Detailed description of the property..." rows={4} />
          </div>

          <div className="space-y-2">
            <Label>Property Image</Label>
            {formData.imageUrl ? (
              <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200">
                <img src={formData.imageUrl} alt="Property Preview" className="w-full h-full object-cover" />
                <button type="button" onClick={removeImage} className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-sm hover:bg-white hover:text-red-600 transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 transition">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadCloud className="w-8 h-8 mb-2 text-gray-400" />
                  <p className="mb-1 text-sm text-gray-500"><span className="font-semibold">Click to upload</span></p>
                  <p className="text-xs text-gray-500">JPG, PNG, WEBP (MAX. 5MB)</p>
                </div>
                <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </Label>
            )}
          </div>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || uploadingImage} className="bg-[#004733] hover:bg-[#003324] text-white">
              {(loading || uploadingImage) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {uploadingImage ? 'Uploading Image...' : property ? 'Save Changes' : 'Create Property'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
