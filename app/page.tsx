"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, RotateCcw, Scan } from "lucide-react"
import { QRScanner } from "@/components/qr-scanner"

interface TicketData {
  bookingId: string
  studentId: string
  holderName: string
  registrationNumber: string
  verificationUrl: string
  isUsed?: boolean
  errorMessage?: string
  scannedAt?: string
}

export default function QRScannerPage() {
  const [isScanning, setIsScanning] = useState(false)
  const [scannedData, setScannedData] = useState<TicketData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const resetScanner = () => {
    setScannedData(null)
    setError(null)
    setIsScanning(false)
    setLoading(false)
  }

  const startScanning = () => {
    setError(null)
    setIsScanning(true)
    setLoading(false)
  }

  const handleScanResult = async (result: string) => {
    try {
      setError(null)
      setIsScanning(false)
      setLoading(true)

      // Parse QR JSON
      let qrData: any
      try {
        const firstParse = JSON.parse(result.trim().replace(/^\uFEFF/, ""))
        qrData = typeof firstParse === "string" ? JSON.parse(firstParse) : firstParse
      } catch (err) {
        console.error("QR parse error:", err)
        setError("Invalid QR code format")
        setLoading(false)
        return
      }

      const { bookingId, studentId, name, registrationNumber, verificationUrl } = qrData

      // Call backend to check ticket status
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_VERIFY_BASE}/${bookingId}/${studentId}`,
        { method: "GET" }
      )

      let data: any = null
      try {
        data = await response.json()
      } catch (err) {
        console.error("Response parse error:", err)
      }

      // Handle invalid / error responses
      if (!response.ok || !data?.success) {
        setScannedData({
          bookingId,
          studentId,
          holderName: name,
          registrationNumber,
          verificationUrl,
          isUsed: data?.message === "Ticket already scanned",
          errorMessage: data?.message || "Ticket invalid",
          scannedAt: data?.scannedAt,
        })
        return
      }

      // Handle valid response
      setScannedData({
        bookingId,
        studentId,
        holderName: name,
        registrationNumber,
        verificationUrl,
        isUsed: false,
      })
    } catch (err) {
      console.error("Scan error:", err)
      setError("Network error or invalid QR code")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center gap-2 mb-4">
            {/* <Scan className="h-8 w-8 text-primary" /> */}
            <img src="/peerhub-small-logo.png" alt="Peerhub logo" className="h-10 w-10" />
            <h1 className="text-2xl font-bold text-foreground "> <span className="text-[#FF6B00] text-3xl ">PeerHub </span> Ticket Scanner</h1>
          </div>
          <p className="text-muted-foreground text-sm">Scan QR code tickets for verification</p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading */}
        {loading && !scannedData && (
          <Card>
            <CardContent className="flex items-center justify-center gap-2 text-primary text-lg animate-pulse">
              ⏳ Verifying ticket...
            </CardContent>
          </Card>
        )}

        {/* Scanner */}
        {!scannedData && !loading && (
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Camera className="h-5 w-5" />
                QR Code Scanner
              </CardTitle>
              <CardDescription>Position the QR code within the camera frame</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isScanning ? (
                <div className="space-y-4">
                  <QRScanner onResult={handleScanResult} onError={setError} />
                  <Button variant="outline" onClick={() => setIsScanning(false)} className="w-full cursor-pointer">
                    Stop Scanning
                  </Button>
                </div>
              ) : (
                <Button onClick={startScanning} className="w-full h-12 cursor-pointer" size="lg">
                  <Camera className="mr-2 h-5 w-5" />
                  Start Scanning
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Scanned Ticket */}
        {scannedData && !loading && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Ticket Details</CardTitle>
                <Badge
                  variant={
                    scannedData.errorMessage
                      ? "destructive"
                      : scannedData.isUsed
                        ? "destructive"
                        : "default"
                  }
                  className="text-xs"
                >
                  {scannedData.errorMessage
                    ? "INVALID ❌"
                    : scannedData.isUsed
                      ? "USED ❌"
                      : "VERIFIED ✅"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium">{scannedData.holderName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reg No:</span>
                  <span className="font-medium">{scannedData.registrationNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Booking ID:</span>
                  <span className="font-mono text-xs">{scannedData.bookingId}</span>
                </div>

                {/* Status messages */}
                {scannedData.errorMessage && (
                  <div className="flex justify-between text-red-600 font-medium">
                    ⚠️ {scannedData.errorMessage}
                  </div>
                )}
                {scannedData.isUsed && !scannedData.errorMessage && (
                  <div className="flex justify-between text-red-600 font-medium">
                    ⚠️ This ticket has already been used!
                  </div>
                )}
                {!scannedData.isUsed && !scannedData.errorMessage && (
                  <div className="flex justify-between text-green-600 font-medium">
                    🎉 Ticket verified successfully!
                  </div>
                )}

                {scannedData.scannedAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Scanned At:</span>
                    <span className="font-medium">
                      {new Date(scannedData.scannedAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={resetScanner} className="flex-1">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Scan Again
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
