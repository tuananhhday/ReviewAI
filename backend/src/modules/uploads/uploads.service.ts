import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { parse } from 'csv-parse/sync';
import { Repository } from 'typeorm';
import { ImportBatch } from '../../database/entities/import-batch.entity';
import { Review } from '../../database/entities/review.entity';

export interface ImportReviewItem {
  hotelId: string;
  platformId: string;
  externalReviewId?: string;
  authorName?: string;
  authorProfileUrl?: string;
  originalRating?: string;
  normalizedRating?: string;
  ratingScaleMin?: string;
  ratingScaleMax?: string;
  reviewTitle?: string;
  reviewText: string;
  language?: string;
  travelerType?: string;
  roomType?: string;
  stayDate?: string;
  reviewDate?: string;
  sourceUrl?: string;
  rawPayload?: Record<string, unknown>;
  processingStatus?: string;
  isDuplicate?: boolean;
}

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(ImportBatch)
    private readonly importBatchRepository: Repository<ImportBatch>,
  ) {}

  async importReviewsFromJsonFile(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!file.originalname.endsWith('.json')) {
      throw new BadRequestException('Only JSON files are supported');
    }

    let data: unknown;

    try {
      const content = file.buffer.toString('utf-8');
      data = JSON.parse(content);
    } catch {
      throw new BadRequestException('Invalid JSON file');
    }

    if (!Array.isArray(data)) {
      throw new BadRequestException(
        'JSON file must contain an array of reviews',
      );
    }

    return this.importReviewsFromJsonBody(
      data as ImportReviewItem[],
      'json_file',
      file.originalname,
    );
  }

  async importReviewsFromCsvFile(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!file.originalname.endsWith('.csv')) {
      throw new BadRequestException('Only CSV files are supported');
    }

    let rows: ImportReviewItem[];

    try {
      const content = file.buffer.toString('utf-8');

      rows = parse(content, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch {
      throw new BadRequestException('Invalid CSV file');
    }

    if (!Array.isArray(rows) || rows.length === 0) {
      throw new BadRequestException('CSV file is empty');
    }

    const result = await this.importReviewsFromJsonBody(
      rows.map((row) => ({
        hotelId: row.hotelId,
        platformId: row.platformId,
        externalReviewId: row.externalReviewId,
        authorName: row.authorName,
        authorProfileUrl: row.authorProfileUrl,
        originalRating: row.originalRating,
        normalizedRating: row.normalizedRating,
        ratingScaleMin: row.ratingScaleMin,
        ratingScaleMax: row.ratingScaleMax,
        reviewTitle: row.reviewTitle,
        reviewText: row.reviewText,
        language: row.language,
        travelerType: row.travelerType,
        roomType: row.roomType,
        stayDate: row.stayDate,
        reviewDate: row.reviewDate,
        sourceUrl: row.sourceUrl,
        rawPayload: {
          source: 'csv_import',
          fileName: file.originalname,
        },
        processingStatus: row.processingStatus || 'imported',
        isDuplicate:
          row.isDuplicate === true ||
          String(row.isDuplicate).toLowerCase() === 'true',
      })),
      'csv',
      file.originalname,
    );

    return {
      fileName: file.originalname,
      ...result,
    };
  }

  async importReviewsFromJsonBody(
    reviews: ImportReviewItem[],
    importType = 'json_body',
    fileName?: string,
  ) {
    if (!Array.isArray(reviews)) {
      throw new BadRequestException('Body must be an array of reviews');
    }

    if (reviews.length === 0) {
      throw new BadRequestException('Review list is empty');
    }

    const imported: Review[] = [];
    const failed: Array<{ index: number; reason: string }> = [];
    const firstValid = reviews.find((item) => item.hotelId && item.platformId);
    let batch: ImportBatch | null = null;

    if (firstValid) {
      batch = await this.importBatchRepository.save(
        this.importBatchRepository.create({
          hotelId: firstValid.hotelId,
          platformId: firstValid.platformId,
          importType,
          fileName: fileName ?? null,
          totalRows: reviews.length,
          successRows: 0,
          failedRows: 0,
          status: 'running',
          errorMessage: null,
          createdBy: null,
          finishedAt: null,
        }),
      );
    }

    for (let i = 0; i < reviews.length; i++) {
      const item = reviews[i];

      try {
        if (!item.hotelId || !item.platformId || !item.reviewText) {
          failed.push({
            index: i,
            reason: 'hotelId, platformId and reviewText are required',
          });
          continue;
        }

        const review = this.reviewRepository.create({
          hotelId: item.hotelId,
          platformId: item.platformId,
          importBatchId: batch?.id ?? null,
          externalReviewId: item.externalReviewId || null,
          authorName: item.authorName || null,
          authorProfileUrl: item.authorProfileUrl || null,
          originalRating: item.originalRating || null,
          normalizedRating: item.normalizedRating || null,
          ratingScaleMin: item.ratingScaleMin || '1.00',
          ratingScaleMax: item.ratingScaleMax || '5.00',
          reviewTitle: item.reviewTitle || null,
          reviewText: item.reviewText,
          language: item.language || null,
          detectedLanguageConfidence: item.language ? '1.0000' : null,
          travelerType: item.travelerType || null,
          roomType: item.roomType || null,
          stayDate: item.stayDate || null,
          reviewDate: item.reviewDate || null,
          sourceUrl: item.sourceUrl || null,
          rawPayload: item.rawPayload || {
            source: 'json_body_import',
          },
          processingStatus: item.processingStatus || 'imported',
          isDuplicate: item.isDuplicate ?? false,
          duplicateOfReviewId: null,
        });

        const saved = await this.reviewRepository.save(review);
        imported.push(saved);
      } catch (error) {
        const dbError = error as { code?: string; detail?: string };

        failed.push({
          index: i,
          reason: dbError.detail || dbError.code || 'Unknown import error',
        });
      }
    }

    if (batch) {
      batch.successRows = imported.length;
      batch.failedRows = failed.length;
      batch.status = failed.length > 0 ? 'completed_with_errors' : 'completed';
      batch.errorMessage = failed.length > 0 ? JSON.stringify(failed) : null;
      batch.finishedAt = new Date();
      await this.importBatchRepository.save(batch);
    }

    return {
      importBatchId: batch?.id ?? null,
      totalRows: reviews.length,
      importedCount: imported.length,
      failedCount: failed.length,
      failed,
      imported,
    };
  }
}
