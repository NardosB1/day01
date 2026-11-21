import { Controller, Get, ParseIntPipe, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { ApiCommonFailures } from "../common/api-failures.decorator.js";
import { Roles } from "../common/roles.guard.js";
import { SlowService } from "./slow.service.js";

// Look at what is NOT in here: no logging, no timeout, no key check, no id handling.
// The only trace of common/ is the @Roles("staff") label, which is just data.
@ApiTags("demo")
@ApiCommonFailures()
@Controller("demo")
export class DemoController {
  constructor(private readonly slow: SlowService) {}

  @Get("slow")
  @ApiOperation({
    summary: "Answer after a delay",
    description: "Waits for the given time, then answers. Use ms=6000 to see the 5-second timeout produce a 408.",
  })
  @ApiQuery({ name: "ms", description: "How long to wait, in milliseconds.", example: 1000 })
  @ApiOkResponse({
    description: "The wait finished in time.",
    schema: { type: "object", properties: { waitedMs: { type: "number" } }, example: { waitedMs: 1000 } },
  })
  @ApiBadRequestResponse({ description: "ms is missing or not a number." })
  slowEndpoint(@Query("ms", ParseIntPipe) ms: number): Promise<{ waitedMs: number }> {
    return this.slow.slowResponse(ms);
  }

  @Get("staff-only")
  @Roles("staff")
  @ApiOperation({
    summary: "Staff-only greeting",
    description: "Only callers whose role is staff get in. The role is a stand-in header until real sign-in exists.",
  })
  @ApiHeader({
    name: "x-role",
    description: "The caller's role. Must be \"staff\" for this route.",
    required: true,
    example: "staff",
  })
  @ApiOkResponse({
    description: "The caller is staff.",
    schema: { type: "object", properties: { message: { type: "string" } }, example: { message: "Welcome, staff." } },
  })
  @ApiForbiddenResponse({ description: "The x-api-key is wrong, or the x-role header is not \"staff\"." })
  staffOnly(): { message: string } {
    return { message: "Welcome, staff." };
  }
}