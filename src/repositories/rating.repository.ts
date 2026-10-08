import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Rating } from '../models';
import { CreateRatingData } from '../types/rating';

export class RatingRepository {
  private get ratings(): Repository<Rating> {
    return AppDataSource.getRepository(Rating);
  }

  async findByOrderId(orderId: number): Promise<Rating | null> {
    return this.ratings.findOne({ where: { orderId } });
  }

  async create(data: CreateRatingData): Promise<Rating> {
    return this.ratings.save(this.ratings.create(data));
  }

  async update(rating: Rating): Promise<Rating> {
    return this.ratings.save(rating);
  }
}

export const ratingRepository = new RatingRepository();
