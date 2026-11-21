import { ApiProperty } from "@nestjs/swagger";

export class DishResponseDto {
  /** Dish id, assigned by the server. */
  @ApiProperty({ example: 1 })
  id!: number;

  /** Id of the restaurant that serves the dish. */
  @ApiProperty({ example: 1 })
  restaurantId!: number;

  /** Name of the dish. */
  @ApiProperty({ example: "Doro Wat" })
  name!: string;

  /** Price in santim (100 santim = 1 ETB). */
  @ApiProperty({ example: 32000 })
  priceSantim!: number;
}