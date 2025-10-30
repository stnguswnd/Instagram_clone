package com.instachat.search;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.annotations.InnerField;
import org.springframework.data.elasticsearch.annotations.MultiField;

import java.time.LocalDateTime;

@Document(indexName = "messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageSearch {

    @Id
    private Integer messageId;

    @Field(type = FieldType.Integer)
    private Integer chatroomId;

    @Field(type = FieldType.Integer)
    private Integer senderId;

    @MultiField(
        mainField = @Field(type = FieldType.Text, analyzer = "standard"),
        otherFields = {
            @InnerField(suffix = "keyword", type = FieldType.Keyword)
        }
    )
    private String content;

    @Field(type = FieldType.Date)
    private LocalDateTime sentAt;
}


