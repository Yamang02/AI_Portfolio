import { BadRequestException } from '@nestjs/common';

export function validatePublicId(publicId: string): string {
  if (publicId.length > 256) {
    throw new BadRequestException('Invalid public ID.');
  }
  return publicId;
}
