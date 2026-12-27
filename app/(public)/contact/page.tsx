"use client"

import { useState, useEffect } from "react"
import { MapPin, Phone, Mail, Clock, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AnimatedSection, StaggerChildren } from "@/components/animated"

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [settings, setSettings] = useState<any>(null)

  useEffect(() => {
    fetch('/api/v1/settings')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setSettings(d.data)
        }
      })
      .catch(console.error)
  }, [])

  return (
    <>
      <section className="relative py-20 sm:py-28 overflow-hidden bg-[#002a1b] text-white">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 text-center">
          <AnimatedSection variant="blur-in" className="mx-auto max-w-3xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 text-white drop-shadow-sm">Contact Us</h1>
            <p className="text-lg sm:text-xl leading-relaxed text-emerald-100/90 font-medium">
              Get in touch with our team of experts. We are here to answer your queries and help you with your property needs.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-3 -mt-24 sm:-mt-32 relative z-20">
            <StaggerChildren className="flex flex-col gap-6 lg:col-span-1" variant="fade-right" staggerMs={100}>
              {[
                { icon: MapPin, title: "Office", value: settings?.address || "Ranchi, Jharkhand, India" },
                { icon: Phone, title: "Phone", value: settings?.phone || "+91 98765 43210" },
                { icon: Mail, title: "Email", value: settings?.email || "info@rajrealestate.com" },
                { icon: Clock, title: "Hours", value: settings?.hours || "Mon-Sat, 9AM - 7PM" },
              ].map((item) => (
                <Card key={item.title} className="group rounded-xl shadow-sm border border-border bg-background hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                  <CardContent className="flex items-center gap-5 p-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground mb-1">{item.title}</p>
                      <p className="text-sm text-muted-foreground font-medium">{item.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </StaggerChildren>

            <AnimatedSection variant="fade-left" delay={200} className="lg:col-span-2">
              <Card className="rounded-xl shadow-sm border border-border bg-background overflow-hidden hover:shadow-md transition-all duration-300">
                <div className="h-1 w-full bg-primary/20 transition-colors duration-500"></div>
                <CardHeader className="p-8 pb-4">
                  <CardTitle className="text-2xl font-bold">Send us a Message</CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-0">
                  {submitted ? (
                    <AnimatedSection variant="scale-up" className="py-12 text-center">
                      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                        <CheckCircle className="h-10 w-10 text-primary" />
                      </div>
                      <p className="text-xl font-bold text-foreground mb-2">Thank you for your message!</p>
                      <p className="text-base text-muted-foreground font-medium mb-8">We will get back to you within 24 hours.</p>
                      <Button className="rounded-full px-8 transition-transform hover:scale-[1.02] hover:shadow-lg" onClick={() => setSubmitted(false)}>Send Another</Button>
                    </AnimatedSection>
                  ) : (
                    <form
                      className="grid gap-6 md:grid-cols-2"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setSubmitError(null);
                        const form = e.currentTarget;
                        const name = (form.querySelector('#name') as HTMLInputElement)?.value?.trim();
                        const email = (form.querySelector('#email') as HTMLInputElement)?.value?.trim();
                        const phone = (form.querySelector('#phone') as HTMLInputElement)?.value?.trim();
                        const subject = (form.querySelector('#subject') as HTMLInputElement)?.value?.trim();
                        const message = (form.querySelector('#message') as HTMLTextAreaElement)?.value?.trim();
                        try {
                          const res = await fetch('/api/v1/contact', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ name, email, phone, subject, message, type: 'Contact' }),
                          });
                          const json = await res.json();
                          if (res.ok && json.success) {
                            setSubmitted(true);
                          } else {
                            setSubmitError(json.message || 'Unable to send your message. Please try again.');
                          }
                        } catch {
                          setSubmitError('Unable to send your message. Please try again.');
                        }
                      }}
                    >
                      {submitError && (
                        <p className="text-sm font-medium text-destructive md:col-span-2">
                          {submitError}
                        </p>
                      )}
                      <div className="flex flex-col gap-2.5">
                        <Label htmlFor="name" className="font-semibold text-muted-foreground">Full Name</Label>
                        <Input id="name" placeholder="Your name" required className="rounded-xl bg-muted/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20" />
                      </div>
                      <div className="flex flex-col gap-2.5">
                        <Label htmlFor="email" className="font-semibold text-muted-foreground">Email</Label>
                        <Input id="email" type="email" placeholder="your@email.com" required className="rounded-xl bg-muted/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20" />
                      </div>
                      <div className="flex flex-col gap-2.5">
                        <Label htmlFor="phone" className="font-semibold text-muted-foreground">Phone</Label>
                        <Input id="phone" placeholder="+91 XXXXX XXXXX" className="rounded-xl bg-muted/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20" />
                      </div>
                      <div className="flex flex-col gap-2.5">
                        <Label htmlFor="subject" className="font-semibold text-muted-foreground">Subject</Label>
                        <Input id="subject" placeholder="How can we help?" required className="rounded-xl bg-muted/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20" />
                      </div>
                      <div className="flex flex-col gap-2.5 md:col-span-2">
                        <Label htmlFor="message" className="font-semibold text-muted-foreground">Message</Label>
                        <Textarea id="message" placeholder="Tell us more about your needs..." rows={5} required className="rounded-xl bg-muted/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20 resize-none" />
                      </div>
                      <div className="md:col-span-2 mt-2">
                        <Button type="submit" className="w-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 rounded-full font-bold text-sm h-12">
                          Send Message
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </>
  )
}
