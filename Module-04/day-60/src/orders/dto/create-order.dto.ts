import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Min } from "class-validator";
import { AREAS, type Area } from "../order.types.js";

// The Swagger CLI plugin reads this class at build time: it adds each property's type,
// whether it is required, the minimum from @Min, and the description from the comments.
// @ApiProperty is only here for what the plugin cannot know: examples and the area list.
export class CreateOrderDto {
  /** Name of the customer placing the order. */
  @ApiProperty({ example: "Hana Tesfaye" })
  @IsString()
  @IsNotEmpty()
  customer!: string;

  /** Delivery area: one of the four areas Addis Eats serves. */
  @ApiProperty({ enum: AREAS, example: "Bole" })
  @IsIn(AREAS)
  area!: Area;

  /** Order total in santim (100 santim = 1 ETB). A whole number, at least 1. */
  @ApiProperty({ example: 38000 })
  @IsInt()
  @Min(1)
  totalSantim!: number;

  /** TeleBirr phone number, digits only with an optional leading +. Optional. */
  @ApiProperty({ example: "0911223344" })
  @IsOptional()
  @IsString()
  @Matches(/^\+?\d{9,15}$/)
  phone?: string;
}