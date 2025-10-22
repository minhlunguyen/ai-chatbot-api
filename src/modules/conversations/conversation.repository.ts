import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Conversation,
  // ConversationDocument,
} from '@schema/conversation.schema';
import { AppConfigService } from '@config/appConfig.service';

@Injectable()
export class ConversationRepository {
  constructor(
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<Conversation>,
    private readonly appConfigService: AppConfigService,
  ) {}

  async create(data: Partial<Conversation>): Promise<Conversation> {
    const created = new this.conversationModel(data);
    return created.save();
  }

  async findById(id: string): Promise<Conversation | null> {
    return this.conversationModel.findById(id).exec();
  }

  async update(
    id: string,
    data: Partial<Conversation>,
  ): Promise<Conversation | null> {
    return this.conversationModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec()
      .then((data) => {
        // console.log(`${JSON.stringify(data)}`);
        return data;
      });
  }

  async pushActivity(id: string, activityStr: string): Promise<void> {
    await this.conversationModel
      .updateOne(
        { _id: id },
        { $push: { 'Document.ConversationData': activityStr } },
      )
      .exec()
      .then((data) => {
        // console.log(`${JSON.stringify(data)}`);
        return data;
      });
  }

  async checkExistsConversation(conversationId: string): Promise<boolean> {
    const conversation = await this.conversationModel.countDocuments({
      _id: `${this.appConfigService.conversationIdPrefix}${conversationId}`,
    });

    return !!conversation;
  }

  async getConversation(conversationId: string) {
    return await this.conversationModel
      .findById(
        `${this.appConfigService.conversationIdPrefix}${conversationId}`,
      )
      .lean();
  }

  async delete(id: string): Promise<void> {
    await this.conversationModel.findByIdAndDelete(id).exec();
  }

  async findAllByUser(userId: string): Promise<Conversation[]> {
    return this.conversationModel.find({ Assistant: userId }).exec();
  }

  async checkEmptyConversation(conversationId: string): Promise<boolean> {
    const conversation = await this.findById(conversationId);
    return conversation?.Document.ConversationData.length == 0;
  }
}
