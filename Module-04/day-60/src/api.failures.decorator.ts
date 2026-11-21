import { applyDecorators } from "@nestjs/common";
import {
  ApiForbiddenResponse,
  ApiRequestTimeoutResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

// The failures that EVERY route can produce, because they come from common/:
// ApiKeyGuard (401, 403) and TimeoutInterceptor (408). Put it once on a controller class
// and Swagger lists them on every endpoint of that controller.
export const ApiCommonFailures = () =>
  applyDecorators(
    ApiUnauthorizedResponse({ description: "The x-api-key header is missing." }),
    ApiForbiddenResponse({ description: "The x-api-key header is present but wrong." }),
    ApiRequestTimeoutResponse({ description: "The handler took longer than 5 seconds." }),
  );