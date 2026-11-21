import { Module } from "@nestjs/common";
import { DemoController } from "./demo.controller.js";
import { SlowService } from "./slow.service.js";

@Module({
  controllers: [DemoController],
  providers: [SlowService],
})
export class DemoModule {}
