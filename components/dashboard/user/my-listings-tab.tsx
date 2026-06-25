import { Search, X, Plus, Home, MapPin, Edit, Trash2, Building2, ShieldCheck } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState, StatusBadge, formatINR } from "./shared"
import Link from "next/link"

interface MyListingsTabProps {
  loading: boolean
  properties: any[]
  filteredProperties: any[]
  listingSearch: string
  setListingSearch: (val: string) => void
  listingFilter: string
  setListingFilter: (val: string) => void
  setShowAddDialog: (val: boolean) => void
  openEdit: (p: any) => void
  handleDelete: (id: string, title: string) => void
}

export function MyListingsTab({
  loading, properties, filteredProperties,
  listingSearch, setListingSearch,
  listingFilter, setListingFilter,
  setShowAddDialog, openEdit, handleDelete
}: MyListingsTabProps) {

  return (
    <div className="animate-fade-in">
      <Card className="border-border/40 shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
        <CardHeader className="border-b border-border/50 px-6 py-4 bg-background/50">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle className="text-base font-bold tracking-tight">
              My Listings
              {properties.length > 0 && <span className="ml-2 text-xs font-semibold text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{properties.length}</span>}
            </CardTitle>
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input placeholder="Search listings…" className="h-9 w-[180px] pl-9 pr-8 text-sm bg-background border-border/50 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
                  value={listingSearch} onChange={(e) => setListingSearch(e.target.value)} />
                {listingSearch && (
                  <button className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 hover:bg-secondary transition-colors" onClick={() => setListingSearch("")}>
                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
              <Select value={listingFilter} onValueChange={setListingFilter}>
                <SelectTrigger className="h-9 w-[130px] text-sm bg-background border-border/50 shadow-sm font-medium"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" className="gap-2 h-9 text-sm shadow-sm rounded-lg" onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4" /> List Property
              </Button>
            </div>
          </div>
        </CardHeader>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
          </div>
        ) : filteredProperties.length === 0 ? (
          properties.length === 0 ? (
            <EmptyState icon={Building2} title="No properties listed yet"
              description="Ready to sell or rent? List your first property on the platform today."
              action={<Button className="gap-2 h-10 px-6 rounded-xl shadow-sm" onClick={() => setShowAddDialog(true)}><Plus className="h-4 w-4" /> List First Property</Button>} />
          ) : (
            <EmptyState icon={Search} title="No results found"
              description={`We couldn't find any properties matching your current filters.`}
              action={<Button variant="outline" size="sm" className="h-9 rounded-lg" onClick={() => { setListingSearch(""); setListingFilter("all") }}>Clear Filters</Button>} />
          )
        ) : (
          <div className="overflow-x-auto">
            {/* Mobile View */}
            <div className="md:hidden flex flex-col gap-4 p-4">
              {filteredProperties.map((p) => (
                <div key={p.id} className="p-5 space-y-4 rounded-xl bg-background border border-border/50 shadow-sm transition-all hover:shadow-md">
                  <div className="flex items-start gap-4">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary/80 border border-border/40 shadow-sm">
                      {p.imageUrl
                        ? <Image src={p.imageUrl} alt={p.title} fill sizes="80px" className="object-cover transition-transform duration-500 hover:scale-110" />
                        : <div className="flex h-full items-center justify-center"><Home className="h-6 w-6 text-muted-foreground/30" /></div>
                      }
                    </div>
                    <div className="min-w-0 flex-1 pt-1">
                      <p className="truncate text-sm font-bold text-foreground leading-snug">{p.title}</p>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3 shrink-0 text-primary/70" /><span className="truncate">{p.location}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm bg-secondary/20 p-3 rounded-lg border border-border/40">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Price</p>
                      <p className="font-black text-primary">{formatINR(p.price)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Details</p>
                      <p className="text-xs font-semibold text-foreground">
                        {[p.beds && `${p.beds} B`, p.baths && `${p.baths} Ba`, p.area && `${p.area} sqft`].filter(Boolean).join(" • ") || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={p.status} />
                      <span className="rounded-md bg-secondary px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{p.listingType} • {p.purpose}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 bg-background rounded-lg border border-border/50 p-0.5 shadow-sm">
                      <Link href={`/dashboard/user/properties/${p.id}/verify`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-600 rounded-md transition-colors" title="Verification Journey">
                          <ShieldCheck className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-md transition-colors" onClick={() => openEdit(p)} title="Edit">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors" onClick={() => handleDelete(p.id, p.title)} title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {p.status === 'rejected' && p.rejectionReason && (
                    <div className="mt-2 text-xs bg-red-500/10 text-red-600 p-3 rounded-lg border border-red-500/20 font-medium">
                      <strong className="font-bold">Rejection Reason:</strong> {p.rejectionReason}
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Desktop View */}
            <Table className="hidden md:table">
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="min-w-[300px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Property</TableHead>
                  <TableHead className="min-w-[120px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Status</TableHead>
                  <TableHead className="min-w-[140px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Price</TableHead>
                  <TableHead className="min-w-[150px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Details</TableHead>
                  <TableHead className="min-w-[120px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Type</TableHead>
                  <TableHead className="text-right min-w-[100px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4 pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProperties.map((p) => (
                  <TableRow key={p.id} className="hover:bg-secondary/30 border-border/50 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-4 py-1">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary border border-border/50 shadow-sm">
                          {p.imageUrl
                            ? <Image src={p.imageUrl} alt={p.title} fill sizes="60px" className="object-cover transition-transform duration-500 hover:scale-110" />
                            : <div className="flex h-full items-center justify-center"><Home className="h-5 w-5 text-muted-foreground/30" /></div>
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate text-sm font-bold leading-tight">{p.title}</p>
                          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mt-1">
                            <MapPin className="h-3 w-3 shrink-0 text-primary/70" /><span className="truncate">{p.location}</span>
                          </p>
                        </div>
                      </div>
                      {p.status === 'rejected' && p.rejectionReason && (
                        <p className="mt-2 text-xs text-red-600 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-md max-w-[280px]">
                          <strong>Rejected:</strong> {p.rejectionReason}
                        </p>
                      )}
                    </TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell className="font-black text-primary">{formatINR(p.price)}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-semibold text-muted-foreground">
                      {[p.beds && `${p.beds} Beds`, p.baths && `${p.baths} Baths`, p.area && `${p.area} sqft`].filter(Boolean).join(" • ") || "—"}
                    </TableCell>
                    <TableCell>
                      <span className="rounded-md bg-secondary/60 border border-border/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {p.listingType} • {p.purpose}
                      </span>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/dashboard/user/properties/${p.id}/verify`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-600 rounded-md transition-colors" title="Verification Journey">
                            <ShieldCheck className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-md transition-colors" onClick={() => openEdit(p)} title="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors" onClick={() => handleDelete(p.id, p.title)} title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  )
}
