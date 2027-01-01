import { Human } from "../../assets/types.js";
import { HumanModel } from "../models/human.model.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

class HumanService {
  private requestCount = 0;

  public async findAll() {
    const currItems = await HumanModel.find();

    LOGGER.info(
      "Fetched humans",
      LogField.int("requestIndex", this.requestCount),
      LogField.int("count", currItems.length)
    );
    this.requestCount++;
    return currItems;
  }

  public async create(fields: Human) {
    LOGGER.debug("Creating human", LogField.object("human", fields));
    const humanToInsert = new HumanModel({
      name: fields.name,
      personality: fields.personality,
      age: fields.age,
      isACitizen: fields.isACitizen
    });

    const humanInsertResult = await humanToInsert.save();
    LOGGER.info("Inserted human successfully");
    return humanInsertResult;
  }

  public async updateById(id: string, fields: Human) {
    const humanUpdateResult = await HumanModel.findByIdAndUpdate<Human>(id, fields, {
      new: true
    });
    LOGGER.info("Updated human successfully", LogField.string("id", id));
    return humanUpdateResult;
  }

  public async deleteById(id: string) {
    const humanDeleteResult = await HumanModel.findByIdAndDelete<Human>(id);
    LOGGER.info("Deleted human successfully", LogField.string("id", id));
    return humanDeleteResult;
  }
}

export const humanService = new HumanService();
