import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseFilters } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { ApiCommonFailures } from "../common/api-failures.decorator.js";
import { ParseAreaPipe } from "../common/parse-area.pipe.js";
import { CreateOrderDto } from "./dto/create-order.dto.js";
import { OrderResponseDto } from "./dto/order-response.dto.js";
import { OrderNotFoundFilter } from "./order-not-found.filter.js";
import { AREAS, type Area, type Order } from "./order.types.js";
import { OrdersService } from "./orders.service.js";

@ApiTags("orders")
@ApiCommonFailures()
@Controller("orders")
@UseFilters(OrderNotFoundFilter)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @ApiOperation({
    summary: "List orders",
    description:
      "Returns every order, or only the orders for one delivery area. " +
      "The area is not case-sensitive: bole, Bole and BOLE all work.",
  })
  @ApiQuery({ name: "area", required: false, enum: AREAS, description: "Only list orders for this area." })
  @ApiOkResponse({ type: OrderResponseDto, isArray: true, description: "The matching orders." })
  @ApiBadRequestResponse({ description: "area is not one of Bole, Kazanchis, Piassa, Megenagna." })
  findAll(@Query("area", ParseAreaPipe) area?: Area): Order[] {
    return this.orders.findAll(area);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one order", description: "Looks an order up by its id." })
  @ApiParam({ name: "id", description: "The order id.", example: 1 })
  @ApiOkResponse({ type: OrderResponseDto, description: "The order." })
  @ApiBadRequestResponse({ description: "id is not a number." })
  @ApiNotFoundResponse({ description: "There is no order with that id." })
  findOne(@Param("id", ParseIntPipe) id: number): Order {
    return this.orders.find(id);
  }

  @Post()
  @ApiOperation({
    summary: "Place an order",
    description:
      "Creates a new order with status \"placed\" and returns it, including the id the server chose. " +
      "Fields that are not listed in the body are ignored.",
  })
  @ApiCreatedResponse({ type: OrderResponseDto, description: "The order that was placed." })
  @ApiBadRequestResponse({
    description: "The body failed validation, for example totalSantim below 1 or an unknown area.",
  })
  create(@Body() dto: CreateOrderDto): Order {
    return this.orders.create(dto);
  }
}