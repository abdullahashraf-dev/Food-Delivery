import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Rating } from '../models';
import { CreateOrderRatingData } from '../types/rating';

export class RatingRepository {
  private get ratings(): Repository<Rating> {
    return AppDataSource.getRepository(Rating);
  }

  async findByOrderAndCustomer(orderId: number, userId: number): Promise<Rating | null> {
    return this.ratings.findOne({ where: { orderId, userId } });
  }

  async create(data: CreateOrderRatingData): Promise<Rating> {
    return this.ratings.save(this.ratings.create(data));
  }
}

export const ratingRepository = new RatingRepository();
