import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UnprocessableEntityException,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import { ApiCommonFailures } from "../common/api-failures.decorator.js";
import { CreateDishDto } from "./dto/create-dish.dto.js";
import { DishResponseDto } from "./dto/dish-response.dto.js";
import { ListDishesQueryDto } from "./dto/list-dishes-query.dto.js";
import type { Dish } from "./dish.interface.js";
import { DishesService } from "./dishes.service.js";

@ApiTags("dishes")
@ApiCommonFailures()
@Controller("dishes")
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  @ApiOperation({
    summary: "List dishes",
    description: "Returns every dish on every menu, or only the dishes of one restaurant.",
  })
  @ApiOkResponse({ type: DishResponseDto, isArray: true, description: "The matching dishes." })
  @ApiBadRequestResponse({ description: "restaurantId is not a whole number of at least 1." })
  findAll(@Query() query: ListDishesQueryDto): Dish[] {
    return this.dishes.findAll(query.restaurantId);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one dish", description: "Looks a dish up by its id." })
  @ApiParam({ name: "id", description: "The dish id.", example: 1 })
  @ApiOkResponse({ type: DishResponseDto, description: "The dish." })
  @ApiBadRequestResponse({ description: "id is not a number." })
  @ApiNotFoundResponse({ description: "There is no dish with that id." })
  findOne(@Param("id", ParseIntPipe) id: number): Dish {
    const dish = this.dishes.findOne(id);
    if (!dish) throw new NotFoundException(`Dish ${id} not found`);
    return dish;
  }

  // 422: the body is well-formed and passes validation, but it points at a
  // restaurant that does not exist. (400 is kept for malformed/invalid fields.)
  @Post()
  @ApiOperation({
    summary: "Add a dish to a restaurant's menu",
    description: "Creates a dish and returns it, including the id the server chose.",
  })
  @ApiCreatedResponse({ type: DishResponseDto, description: "The dish that was created." })
  @ApiBadRequestResponse({
    description: "The body failed validation, for example priceSantim below 1 or not a whole number.",
  })
  @ApiUnprocessableEntityResponse({
    description: "The body is valid, but no restaurant has that restaurantId.",
  })
  create(@Body() dto: CreateDishDto): Dish {
    if (!this.dishes.restaurantExists(dto.restaurantId)) {
      throw new UnprocessableEntityException(`Restaurant ${dto.restaurantId} does not exist`);
    }
    return this.dishes.create(dto);
  }
}