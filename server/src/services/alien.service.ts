import { AlienBase, AlienDTO, AlienModel } from "../models/alien.model.js";
import { toAlienDTO } from "../shared/dto-mappers.js";
import { LogField, LOGGER } from "../shared/logging/index.js";
import { Optional } from "../shared/types.js";

class AlienService {
  private requestCount = 0;

  public async findAll(): Promise<AlienDTO[]> {
    const docs = await AlienModel.find();

    LOGGER.info("Fetched aliens", LogField.int("requestIndex", this.requestCount), LogField.int("count", docs.length));
    this.requestCount++;
    return docs.map(toAlienDTO);
  }

  public async findById(id: string): Promise<Optional<AlienDTO>> {
    const doc = await AlienModel.findById(id);
    if (doc == null) {
      return null;
    }

    LOGGER.debug("Fetched alien by ID", LogField.string("id", id));
    return toAlienDTO(doc);
  }

  public async create(fields: AlienBase): Promise<AlienDTO> {
    const alienToInsert = new AlienModel({
      name: fields.name,
      tech: fields.tech,
      age: fields.age,
      sub: fields.sub
    });

    const saved = await alienToInsert.save();
    const dto = toAlienDTO(saved);
    LOGGER.info("Inserted alien successfully", LogField.string("id", dto.id));
    return dto;
  }

  public async updateById(id: string, fields: AlienBase): Promise<Optional<AlienDTO>> {
    const updated = await AlienModel.findByIdAndUpdate(id, fields, {
      new: true,
      runValidators: true
    });
    if (updated == null) {
      return null;
    }

    LOGGER.info("Updated alien successfully", LogField.string("id", id));
    return toAlienDTO(updated);
  }

  public async deleteById(id: string): Promise<boolean> {
    const deleted = await AlienModel.findByIdAndDelete(id);
    if (deleted == null) {
      return false;
    }

    LOGGER.info("Deleted alien successfully", LogField.string("id", id));
    return true;
  }
}

export const alienService = new AlienService();
