import { HumanBase, HumanDTO, HumanModel } from "../models/human.model.js";
import { toHumanDTO } from "../shared/dto-mappers.js";
import { LogField, LOGGER } from "../shared/logging/index.js";
import { Optional } from "../shared/types.js";

class HumanService {
  private requestCount = 0;

  public async findAll(): Promise<HumanDTO[]> {
    const docs = await HumanModel.find();

    LOGGER.info("Fetched humans", LogField.int("requestIndex", this.requestCount), LogField.int("count", docs.length));
    this.requestCount++;
    return docs.map(toHumanDTO);
  }

  public async findById(id: string): Promise<Optional<HumanDTO>> {
    const doc = await HumanModel.findById(id);
    if (doc == null) {
      return null;
    }

    LOGGER.debug("Fetched human by ID", LogField.string("id", id));
    return toHumanDTO(doc);
  }

  public async create(fields: HumanBase): Promise<HumanDTO> {
    LOGGER.debug("Creating human", LogField.object("human", fields));
    const humanToInsert = new HumanModel({
      name: fields.name,
      personality: fields.personality,
      age: fields.age,
      isACitizen: fields.isACitizen
    });

    const saved = await humanToInsert.save();
    const dto = toHumanDTO(saved);
    LOGGER.info("Inserted human successfully", LogField.string("id", dto.id));
    return dto;
  }

  public async updateById(id: string, fields: HumanBase): Promise<Optional<HumanDTO>> {
    const updated = await HumanModel.findByIdAndUpdate(id, fields, {
      new: true,
      runValidators: true
    });
    if (updated == null) {
      return null;
    }

    LOGGER.info("Updated human successfully", LogField.string("id", id));
    return toHumanDTO(updated);
  }

  public async deleteById(id: string): Promise<boolean> {
    const deleted = await HumanModel.findByIdAndDelete(id);
    if (deleted == null) {
      return false;
    }

    LOGGER.info("Deleted human successfully", LogField.string("id", id));
    return true;
  }
}

export const humanService = new HumanService();
