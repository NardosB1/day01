import { Injectable } from "@nestjs/common";
import { RESTAURANT_SEED, type Restaurant } from "./restaurant.seed.js";

@Injectable()
export class RestaurantsService {
  findAll(): Restaurant[] {
    return [...RESTAURANT_SEED];
  }

  findOne(id: number): Restaurant | undefined {
    return RESTAURANT_SEED.find((restaurant) => restaurant.id === id);
  }
}