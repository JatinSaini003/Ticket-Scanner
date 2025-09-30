import { type NextRequest, NextResponse } from "next/server"

// Mock database - replace with your actual database calls
const mockTickets = new Map([
  ["TKT-2024-001", {
    id: "TKT-2024-001",
    eventName: "Annual Company Conference",
    ticketType: "VIP Access",
    holderName: "Alice",
    seatNumber: "B-12",
    validUntil: "2024-12-31",
    isUsed: false
  }],
  ["TKT-2024-002", {
    id: "TKT-2024-002",
    eventName: "Annual Company Conference",
    ticketType: "General Admission",
    holderName: "Bob",
    validUntil: "2024-12-31",
    isUsed: true
  }]
])


export async function POST(request: NextRequest) {
  try {
    const { ticketId } = await request.json()

    if (!ticketId) {
      return NextResponse.json({ message: "Ticket ID is required" }, { status: 400 })
    }

    // Check if ticket exists
    const ticket = mockTickets.get(ticketId)
    if (!ticket) {
      return NextResponse.json({ message: "Ticket not found" }, { status: 404 })
    }

    // Check if ticket is already used
    if (ticket.isUsed) {
      return NextResponse.json({ message: "Ticket has already been used" }, { status: 409 })
    }

    // Mark ticket as used
    ticket.isUsed = true
    mockTickets.set(ticketId, ticket)

    // In a real implementation, you would:
    // 1. Update your database
    // 2. Log the verification event
    // 3. Send notifications if needed

    return NextResponse.json({
      message: "Ticket verified successfully",
      ticket: ticket,
    })
  } catch (error) {
    console.error("Verification error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
