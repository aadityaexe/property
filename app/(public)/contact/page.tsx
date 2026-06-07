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
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <AnimatedSection variant="blur-in" className="mb-12 text-center">
        <h1 className="text-3xl font-bold text-foreground">Contact Us</h1>
        <p className="mt-2 text-muted-foreground">Get in touch with our team for any queries</p>
      </AnimatedSection>

      <div className="grid gap-8 lg:grid-cols-3">
        <StaggerChildren className="flex flex-col gap-4 lg:col-span-1" variant="fade-right" staggerMs={100}>
          {[
            { icon: MapPin, title: "Office", value: settings?.address || "Ranchi, Jharkhand, India" },
            { icon: Phone, title: "Phone", value: settings?.phone || "+91 98765 43210" },
            { icon: Mail, title: "Email", value: settings?.email || "info@rajrealestate.com" },
            { icon: Clock, title: "Hours", value: settings?.hours || "Mon-Sat, 9AM - 7PM" },
          ].map((item) => (
            <Card key={item.title} className="card-hover rounded-2xl shadow-sm border-border/60 bg-white hover:shadow-lg transition-all duration-300">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 transition-transform duration-300 hover:scale-110">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </StaggerChildren>

        <AnimatedSection variant="fade-left" delay={200} className="lg:col-span-2">
          <Card className="rounded-2xl shadow-md border-border/60 bg-white overflow-hidden">
            <CardHeader>
              <CardTitle>Send us a Message</CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <AnimatedSection variant="scale-up" className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <CheckCircle className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-lg font-medium text-foreground">Thank you for your message!</p>
                  <p className="text-sm text-muted-foreground">We will get back to you within 24 hours.</p>
                  <Button className="mt-4 transition-transform hover:scale-[1.02]" onClick={() => setSubmitted(false)}>Send Another</Button>
                </AnimatedSection>
              ) : (
                <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }}>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" placeholder="Your name" required className="transition-shadow focus:shadow-md" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="your@email.com" required className="transition-shadow focus:shadow-md" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" placeholder="+91 XXXXX XXXXX" className="transition-shadow focus:shadow-md" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" required className="transition-shadow focus:shadow-md" />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea id="message" placeholder="Tell us more about your needs..." rows={5} required className="transition-shadow focus:shadow-md" />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit" className="w-full transition-transform hover:scale-[1.01] active:scale-[0.99] sm:w-auto">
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
  )
}
