import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { ApiCommonFailures } from './common/api-failures.decorator.js';

@ApiTags('system')
@ApiCommonFailures()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Check that the API is up',
    description: 'Answers with a plain-text greeting. Handy as a first call to test your API key.',
  })
  @ApiOkResponse({ description: 'The API is running.', schema: { type: 'string', example: 'Hello World!' } })
  getHello(): string {
    return this.appService.getHello();
  }
}