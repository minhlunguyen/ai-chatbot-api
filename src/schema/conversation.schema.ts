import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export class ConversationData {
  ConversationData: string[];

  ETag?: string | null;
}

@Schema({ collection: 'conversationInfo' })
export class Conversation {
  @Prop({ type: String })
  _id: string;

  @Prop({ type: ConversationData, required: true })
  Document: ConversationData;

  @Prop({ type: Date, required: false })
  Timestamp?: Date;

  @Prop({ type: String, required: false })
  Assistant?: string;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
