import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString, Min } from "class-validator";

export class CreateDishDto {
  /** Name of the dish as it appears on the menu. */
  @ApiProperty({ example: "Genfo" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  /** Price in santim (100 santim = 1 ETB). A whole number, at least 1. */
  @ApiProperty({ example: 16000 })
  @IsInt()
  @Min(1)
  priceSantim!: number;

  /** Id of the restaurant that serves this dish. It must exist (ids 1 to 4). */
  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  restaurantId!: number;
}