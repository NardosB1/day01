import { Controller, Get, ParseIntPipe, Query } from "@nestjs/common";
import { Roles } from "../common/roles.guard.js";
import { SlowService } from "./slow.service.js";

// Look at what is NOT in here: no logging, no timeout, no key check, no id handling.
// The only trace of common/ is the @Roles("staff") label, which is just data.
@Controller("demo")
export class DemoController {
  constructor(private readonly slow: SlowService) {}

  @Get("slow")
  slowEndpoint(@Query("ms", ParseIntPipe) ms: number): Promise<{ waitedMs: number }> {
    return this.slow.slowResponse(ms);
  }

  @Get("staff-only")
  @Roles("staff")
  staffOnly(): { message: string } {
    return { message: "Welcome, staff." };
  }
}
