import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { ImageUpload } from "@/components/image-upload"

interface ProfileTabProps {
  user: any
  profileForm: any
  setProfileForm: (val: any) => void
  handleUpdateProfile: (e: React.FormEvent) => void
  profileSaving: boolean
  load: (silent?: boolean) => void
}

export function ProfileTab({
  user, profileForm, setProfileForm, handleUpdateProfile, profileSaving, load
}: ProfileTabProps) {
  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <Card className="border-border/40 shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardHeader className="border-b border-border/50 px-6 py-5 bg-background/50">
          <CardTitle className="text-lg font-bold tracking-tight">My Profile & Payout Settings</CardTitle>
          <p className="text-sm text-muted-foreground">Manage your personal information, credentials, and bank details.</p>
        </CardHeader>
        <CardContent className="p-0">
          <form onSubmit={handleUpdateProfile} className="divide-y divide-border/40">
            
            {/* Top Profile Section */}
            <div className="flex flex-col md:flex-row items-center gap-6 p-6 sm:p-8 bg-secondary/10">
              <div className="shrink-0 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-br from-primary/30 to-primary/0 rounded-full blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
                <div className="relative">
                  <ImageUpload
                    value={profileForm.avatarUrl}
                    onChange={(url) => setProfileForm({ ...profileForm, avatarUrl: url })}
                    folder="avatars"
                    label=""
                    isAvatar={true}
                  />
                </div>
              </div>
              <div className="text-center md:text-left">
                <h3 className="text-2xl font-bold tracking-tight">{user?.name || "Welcome!"}</h3>
                <div className="flex items-center justify-center md:justify-start gap-2 mt-1.5">
                  <span className="bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md">{user?.role || "User"}</span>
                  <span className="text-sm font-medium text-muted-foreground">{user?.email}</span>
                </div>
              </div>
            </div>

            {/* Basic Info */}
            <div className="p-6 sm:p-8 space-y-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                Personal Information <span className="h-px flex-1 bg-border/50"></span>
              </h4>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="prof-firstName" className="text-xs font-semibold text-muted-foreground">First Name</Label>
                  <Input id="prof-firstName" value={profileForm.firstName} className="bg-background/50 h-11"
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="prof-lastName" className="text-xs font-semibold text-muted-foreground">Last Name</Label>
                  <Input id="prof-lastName" value={profileForm.lastName} className="bg-background/50 h-11"
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="prof-phone" className="text-xs font-semibold text-muted-foreground">Phone Number</Label>
                  <Input id="prof-phone" value={profileForm.phone} className="bg-background/50 h-11"
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="prof-bio" className="text-xs font-semibold text-muted-foreground">Bio / Intro</Label>
                  <Textarea id="prof-bio" placeholder="Tell us about yourself…" value={profileForm.bio} className="bg-background/50 resize-y"
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} rows={3} />
                </div>
              </div>
            </div>

            {/* Credentials (If Agent or Seller) */}
            {(user?.role === "agent" || user?.role === "seller") && (
              <div className="p-6 sm:p-8 space-y-6 bg-secondary/10">
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  Professional Credentials <span className="h-px flex-1 bg-border/50"></span>
                </h4>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="prof-license" className="text-xs font-semibold text-muted-foreground">RERA License Number</Label>
                    <Input id="prof-license" placeholder="e.g. PR/JH/12345/2026" value={profileForm.licenseNumber} className="bg-background h-11"
                      onChange={(e) => setProfileForm({ ...profileForm, licenseNumber: e.target.value })} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="prof-brokerage" className="text-xs font-semibold text-muted-foreground">Agency / Brokerage Name</Label>
                    <Input id="prof-brokerage" placeholder="e.g. Ranchi Realtors Ltd" value={profileForm.brokerageName} className="bg-background h-11"
                      onChange={(e) => setProfileForm({ ...profileForm, brokerageName: e.target.value })} />
                  </div>
                </div>
              </div>
            )}

            {/* Bank & Address Details */}
            <div className="p-6 sm:p-8 space-y-8">
              <div className="space-y-6">
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  Bank Details & Payouts <span className="h-px flex-1 bg-border/50"></span>
                </h4>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="prof-bank" className="text-xs font-semibold text-muted-foreground">Account Details (Bank, A/C No, IFSC)</Label>
                  <Textarea id="prof-bank" placeholder="e.g. State Bank of India, A/C: 1234567890, IFSC: SBIN0001234"
                    value={profileForm.bankDetails} className="bg-background/50 resize-y"
                    onChange={(e) => setProfileForm({ ...profileForm, bankDetails: e.target.value })} rows={2} />
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  Contact Address <span className="h-px flex-1 bg-border/50"></span>
                </h4>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="prof-address" className="text-xs font-semibold text-muted-foreground">Street Address</Label>
                  <Input id="prof-address" placeholder="123 Main St" value={profileForm.address} className="bg-background/50 h-11"
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
                </div>
                <div className="grid gap-6 grid-cols-2 md:grid-cols-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="prof-city" className="text-xs font-semibold text-muted-foreground">City</Label>
                    <Input id="prof-city" placeholder="Ranchi" value={profileForm.city} className="bg-background/50 h-11"
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="prof-state" className="text-xs font-semibold text-muted-foreground">State</Label>
                    <Input id="prof-state" placeholder="Jharkhand" value={profileForm.state} className="bg-background/50 h-11"
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="prof-zip" className="text-xs font-semibold text-muted-foreground">ZIP Code</Label>
                    <Input id="prof-zip" placeholder="834001" value={profileForm.zipCode} className="bg-background/50 h-11"
                      onChange={(e) => setProfileForm({ ...profileForm, zipCode: e.target.value })} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="prof-country" className="text-xs font-semibold text-muted-foreground">Country</Label>
                    <Input id="prof-country" placeholder="India" value={profileForm.country} className="bg-background/50 h-11"
                      onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 p-6 sm:px-8 bg-background/50">
              <Button type="button" variant="ghost" onClick={() => load(true)} className="h-10 px-5 rounded-xl font-medium">Discard Changes</Button>
              <Button type="submit" disabled={profileSaving} className="h-10 px-8 rounded-xl font-bold shadow-sm">
                {profileSaving ? "Saving…" : "Save Profile"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
