import { Alien } from "../../assets/types.js";
import { AlienModel } from "../models/alien.model.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

class AlienService {
  private requestCount = 0;

  public async findAll() {
    const currItems = await AlienModel.find();

    LOGGER.info(
      "Fetched aliens",
      LogField.int("requestIndex", this.requestCount),
      LogField.int("count", currItems.length)
    );
    this.requestCount++;
    return currItems;
  }

  public async create(fields: Partial<Alien>) {
    const alienToInsert = new AlienModel({
      name: fields.name,
      tech: fields.tech,
      age: fields.age,
      sub: fields.sub
    });

    const alienInsertResult = await alienToInsert.save();
    LOGGER.info("Inserted alien successfully");
    return alienInsertResult;
  }

  public async updateById(id: string, fields: Alien) {
    const alienUpdateResult = await AlienModel.findByIdAndUpdate<Alien>(id, fields, {
      new: true
    });
    LOGGER.info("Updated alien successfully", LogField.string("id", id));
    return alienUpdateResult;
  }

  public async deleteById(id: string) {
    const alienDeleteResult = await AlienModel.findByIdAndDelete<Alien>(id);
    LOGGER.info("Deleted alien successfully", LogField.string("id", id));
    return alienDeleteResult;
  }
}

export const alienService = new AlienService();
