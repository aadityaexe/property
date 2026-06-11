"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Settings, Save, Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Image as ImageIcon } from "lucide-react"
import { ImageUpload } from "@/components/image-upload"

export function SettingsTab() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    logoUrl: "",
    phone: "",
    email: "",
    address: "",
    hours: "",
    facebook: "",
    instagram: "",
    twitter: "",
    statProperties: 5000,
    statOwners: 1200,
    statDocuments: 3000,
    statRating: 4.8,
    statSupport: 24
  })

  useEffect(() => {
    async function loadSettings() {
      setLoading(true)
      try {
        const res = await fetch('/api/v1/settings')
        const json = await res.json()
        if (res.ok && json.success && json.data) {
          setForm({
            logoUrl: json.data.logoUrl || "",
            phone: json.data.phone || "",
            email: json.data.email || "",
            address: json.data.address || "",
            hours: json.data.hours || "",
            facebook: json.data.facebook || "",
            instagram: json.data.instagram || "",
            twitter: json.data.twitter || "",
            statProperties: json.data.statProperties ?? 5000,
            statOwners: json.data.statOwners ?? 1200,
            statDocuments: json.data.statDocuments ?? 3000,
            statRating: json.data.statRating ?? 4.8,
            statSupport: json.data.statSupport ?? 24
          })
        }
      } catch (e) {
        console.error(e)
        toast.error("Failed to load settings")
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(form)
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success("Site settings updated successfully!")
      } else {
        toast.error(json.message || "Failed to update settings")
      }
    } catch (e) {
      toast.error("An error occurred")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading settings...</div>
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold">Global Site Settings</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Brand Identity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Site Logo</Label>
                <div className="max-w-[200px]">
                  <ImageUpload 
                    value={form.logoUrl} 
                    onChange={url => setForm({...form, logoUrl: url})} 
                    folder="settings"
                    compact
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Leave empty to use the default logo.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Phone className="h-4 w-4" /> Phone Number</Label>
                <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 XXXXX XXXXX" required />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Mail className="h-4 w-4" /> Email Address</Label>
                <Input value={form.email} onChange={e => setForm({...form, email: e.target.value})} type="email" placeholder="info@example.com" required />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Office Address</Label>
                <Input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Full address" required />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="flex items-center gap-2"><Clock className="h-4 w-4" /> Business Hours</Label>
                <Input value={form.hours} onChange={e => setForm({...form, hours: e.target.value})} placeholder="e.g. Mon-Sat, 9AM - 7PM" required />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Social Media Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Facebook className="h-4 w-4" /> Facebook URL</Label>
                <Input value={form.facebook} onChange={e => setForm({...form, facebook: e.target.value})} placeholder="https://facebook.com/..." />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Instagram className="h-4 w-4" /> Instagram URL</Label>
                <Input value={form.instagram} onChange={e => setForm({...form, instagram: e.target.value})} placeholder="https://instagram.com/..." />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Twitter className="h-4 w-4" /> Twitter URL</Label>
                <Input value={form.twitter} onChange={e => setForm({...form, twitter: e.target.value})} placeholder="https://twitter.com/..." />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Homepage Stats Counter</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Properties Listed</Label>
                <Input value={form.statProperties} onChange={e => setForm({...form, statProperties: Number(e.target.value) || 0})} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Verified Owners</Label>
                <Input value={form.statOwners} onChange={e => setForm({...form, statOwners: Number(e.target.value) || 0})} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Documents Checked</Label>
                <Input value={form.statDocuments} onChange={e => setForm({...form, statDocuments: Number(e.target.value) || 0})} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Customer Rating</Label>
                <Input value={form.statRating} onChange={e => setForm({...form, statRating: parseFloat(e.target.value) || 0})} type="number" step="0.1" />
              </div>
              <div className="space-y-2">
                <Label>Expert Support</Label>
                <Input value={form.statSupport} onChange={e => setForm({...form, statSupport: Number(e.target.value) || 0})} type="number" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="gap-2">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  )
}
