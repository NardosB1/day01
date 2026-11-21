import { Injectable } from "@nestjs/common";

// Exists only to PROVE the TimeoutInterceptor: a method whose delay you choose.
@Injectable()
export class SlowService {
  async slowResponse(ms: number): Promise<{ waitedMs: number }> {
    await new Promise<void>((resolve) => setTimeout(resolve, ms));
    return { waitedMs: ms };
  }
}
