import { Module } from "@nestjs/common";
import { DishesModule } from "../dishes/dishes.module.js";
import { RestaurantsController } from "./restaurants.controller.js";
import { RestaurantsService } from "./restaurants.service.js";

// DishesModule exports DishesService, which the sub-resource route needs (Day 56's idea).
@Module({
  imports: [DishesModule],
  controllers: [RestaurantsController],
  providers: [RestaurantsService],
})
export class RestaurantsModule {}