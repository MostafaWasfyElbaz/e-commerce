import { Injectable } from '@nestjs/common';
import {
  FilterQuery,
  HydratedDocument,
  Model,
  ProjectionType,
  QueryOptions,
  FlattenMaps,
  CreateOptions,
  UpdateResult,
} from 'mongoose';

@Injectable()
export class DBRepo<T> {
  constructor(protected readonly model: Model<T>) {}
  findOne = async ({
    filter,
    projection,
    options,
  }: {
    filter: FilterQuery<T>;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T>;
  }): Promise<
    FlattenMaps<HydratedDocument<T>> | HydratedDocument<T> | null
  > => {
    const query = this.model.findOne(filter, projection, options);
    if (options?.lean) {
      query.lean();
    }
    const doc = await query.exec();
    return doc;
  };

  create = async ({
    data,
    options,
  }: {
    data: Partial<HydratedDocument<T>> | Partial<HydratedDocument<T>>[];
    options?: CreateOptions;
  }): Promise<T[]> => {
    return this.model.create([data], options);
  };

  updateOne = async ({
    filter,
    data,
  }: {
    filter: FilterQuery<T>;
    data: Partial<HydratedDocument<T>>;
  }): Promise<UpdateResult> => {
    const updatedDoc = await this.model.updateOne(filter, data);
    return updatedDoc;
  };
}
