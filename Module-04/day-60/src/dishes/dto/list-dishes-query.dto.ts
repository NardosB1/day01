import { Type } from "class-transformer";
import { IsInt, IsOptional, Min } from "class-validator";

// No Swagger decorator anywhere in this class: the CLI plugin documents the query
// parameter by itself (optional, integer, minimum 1, with the description below).
export class ListDishesQueryDto {
  /** Only list the dishes of this restaurant. Leave empty to list every dish. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId?: number;
}