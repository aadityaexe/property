"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Settings, Save, Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Image as ImageIcon, RefreshCw } from "lucide-react"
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

  const loadSettings = async () => {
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

  useEffect(() => {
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
    <div className="flex h-full w-full max-w-full flex-col min-w-0 gap-6 p-1 pb-10">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" /> Global Site Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage global configuration, branding, and contact details.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadSettings()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button onClick={handleSubmit} disabled={saving} className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm gap-2">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>

      <div className="max-w-4xl space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900">Brand Identity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><ImageIcon className="h-4 w-4 text-gray-400" /> Site Logo</Label>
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

          <Card className="shadow-sm border-gray-100">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><Phone className="h-4 w-4 text-gray-400" /> Phone Number</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 XXXXX XXXXX" required />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><Mail className="h-4 w-4 text-gray-400" /> Email Address</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.email} onChange={e => setForm({...form, email: e.target.value})} type="email" placeholder="info@example.com" required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><MapPin className="h-4 w-4 text-gray-400" /> Office Address</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Full address" required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><Clock className="h-4 w-4 text-gray-400" /> Business Hours</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.hours} onChange={e => setForm({...form, hours: e.target.value})} placeholder="e.g. Mon-Sat, 9AM - 7PM" required />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-gray-100">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900">Social Media Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><Facebook className="h-4 w-4 text-blue-600" /> Facebook URL</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.facebook} onChange={e => setForm({...form, facebook: e.target.value})} placeholder="https://facebook.com/..." />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><Instagram className="h-4 w-4 text-pink-600" /> Instagram URL</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.instagram} onChange={e => setForm({...form, instagram: e.target.value})} placeholder="https://instagram.com/..." />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-700 font-semibold"><Twitter className="h-4 w-4 text-sky-500" /> Twitter URL</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.twitter} onChange={e => setForm({...form, twitter: e.target.value})} placeholder="https://twitter.com/..." />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-gray-100">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900">Homepage Stats Counter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Properties Listed</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.statProperties} onChange={e => setForm({...form, statProperties: Number(e.target.value) || 0})} type="number" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Verified Owners</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.statOwners} onChange={e => setForm({...form, statOwners: Number(e.target.value) || 0})} type="number" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Documents Checked</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.statDocuments} onChange={e => setForm({...form, statDocuments: Number(e.target.value) || 0})} type="number" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Customer Rating</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.statRating} onChange={e => setForm({...form, statRating: parseFloat(e.target.value) || 0})} type="number" step="0.1" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Expert Support</Label>
                  <Input className="border-gray-200 shadow-sm" value={form.statSupport} onChange={e => setForm({...form, statSupport: Number(e.target.value) || 0})} type="number" />
                </div>
              </div>
            </CardContent>
          </Card>

        </form>
      </div>
    </div>
  )
}
