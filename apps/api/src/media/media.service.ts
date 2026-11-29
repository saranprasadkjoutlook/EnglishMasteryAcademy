import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  BlobSASPermissions,
  SASProtocol,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
} from '@azure/storage-blob';
import { randomUUID } from 'node:crypto';
import { MediaStatus, MediaVisibility } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { CreateMediaUploadDto } from './media.dto.js';

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async createUpload(userId: string, dto: CreateMediaUploadDto) {
    const accountName = this.config.get<string>('AZURE_STORAGE_ACCOUNT_NAME');
    const accountKey = this.config.get<string>('AZURE_STORAGE_ACCOUNT_KEY');
    const containerName =
      dto.contentType.startsWith('audio/')
        ? this.config.get<string>('AZURE_STORAGE_PRIVATE_AUDIO_CONTAINER', 'private-media')
        : this.config.get<string>('AZURE_STORAGE_PRIVATE_CONTAINER', 'private-media');
    if (!accountName || !accountKey) {
      throw new ServiceUnavailableException(
        'Azure Blob Storage upload credentials are not configured',
      );
    }
    if (dto.contentType.startsWith('audio/') && !dto.consentCaptured) {
      throw new BadRequestException('Audio upload consent must be captured');
    }

    const blobName = `${userId}/${randomUUID()}-${dto.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const asset = await this.prisma.mediaAsset.create({
      data: {
        ownerId: userId,
        name: dto.name,
        contentType: dto.contentType,
        sizeBytes: dto.sizeBytes,
        blobContainer: containerName,
        blobName,
        visibility: MediaVisibility.PRIVATE,
        status: MediaStatus.PENDING,
        consentCaptured: dto.consentCaptured ?? false,
      },
    });

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const credential = new StorageSharedKeyCredential(accountName, accountKey);
    const sas = generateBlobSASQueryParameters(
      {
        containerName,
        blobName,
        permissions: BlobSASPermissions.parse('cw'),
        startsOn: new Date(Date.now() - 60 * 1000),
        expiresOn: expiresAt,
        protocol: SASProtocol.Https,
      },
      credential,
    ).toString();
    const uploadUrl = `https://${accountName}.blob.core.windows.net/${encodeURIComponent(containerName)}/${blobName.split('/').map(encodeURIComponent).join('/')}?${sas}`;

    return { assetId: asset.id, uploadUrl, expiresAt };
  }

  async markReady(assetId: string) {
    return this.prisma.mediaAsset.update({
      where: { id: assetId },
      data: { status: MediaStatus.READY },
    });
  }

  async createAccessUrl(userId: string, assetId: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!asset) throw new NotFoundException('Media asset not found');
    if (asset.visibility === MediaVisibility.PRIVATE && asset.ownerId !== userId) {
      throw new ForbiddenException('You cannot access this media');
    }
    if (asset.status !== MediaStatus.READY) {
      throw new ForbiddenException('Media is not ready');
    }

    const accountName = this.config.get<string>('AZURE_STORAGE_ACCOUNT_NAME');
    const accountKey = this.config.get<string>('AZURE_STORAGE_ACCOUNT_KEY');
    if (!accountName || !accountKey) {
      throw new ServiceUnavailableException('Azure Blob Storage is not configured');
    }
    const credential = new StorageSharedKeyCredential(accountName, accountKey);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const sas = generateBlobSASQueryParameters(
      {
        containerName: asset.blobContainer,
        blobName: asset.blobName,
        permissions: BlobSASPermissions.parse('r'),
        startsOn: new Date(Date.now() - 60 * 1000),
        expiresOn: expiresAt,
        protocol: SASProtocol.Https,
      },
      credential,
    ).toString();
    const url = `https://${accountName}.blob.core.windows.net/${encodeURIComponent(asset.blobContainer)}/${asset.blobName.split('/').map(encodeURIComponent).join('/')}?${sas}`;
    return { url, expiresAt };
  }
}
