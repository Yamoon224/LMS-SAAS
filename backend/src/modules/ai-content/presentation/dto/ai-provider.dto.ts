import { ApiProperty } from "@nestjs/swagger";
import { IsIn } from "class-validator";

export class TestAiProviderDto {
  @ApiProperty({ enum: ["content", "image"] })
  @IsIn(["content", "image"])
  target!: "content" | "image";
}
