import { Controller, Get, Module, NotFoundException, Query } from '@nestjs/common';
import { IsInt } from 'class-validator';
import { AppModule } from '../../src/app.module';

class CountQuery {
  @IsInt()
  count!: number;
}

@Controller({ path: 'test', version: '1' })
class RuntimeTestController {
  @Get('success')
  success(): { value: string } {
    return { value: 'ok' };
  }

  @Get('validation')
  validation(@Query() _query: CountQuery): { value: string } {
    return { value: 'valid' };
  }

  @Get('not-found')
  notFound(): never {
    throw new NotFoundException('private detail');
  }

  @Get('failure')
  failure(): never {
    throw new Error('secret database detail');
  }

  @Get('failure-cause')
  failureCause(): never {
    // Mirrors a Drizzle-wrapped PostgreSQL error: the SQLSTATE code lives on
    // the cause, not on the thrown error itself.
    const pgError = Object.assign(
      new Error('permission denied for table writing'),
      { code: '42501' },
    );
    throw new Error('Failed query: select ... from writing', { cause: pgError });
  }

  @Get('limited')
  limited(): { value: string } {
    return { value: 'limited' };
  }
}

@Module({ imports: [AppModule], controllers: [RuntimeTestController] })
export class HttpTestModule {}
