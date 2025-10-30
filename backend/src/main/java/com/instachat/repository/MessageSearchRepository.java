package com.instachat.repository;

import com.instachat.search.MessageSearch;
import org.springframework.data.elasticsearch.annotations.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageSearchRepository extends ElasticsearchRepository<MessageSearch, Integer> {
    
    /**
     * 메시지 내용 검색 (특수문자 포함)
     * Wildcard 쿼리를 content.keyword 필드에 적용하여 특수문자도 검색 가능
     */
    @Query("{\"wildcard\": {\"content.keyword\": {\"value\": \"*?0*\", \"case_insensitive\": true}}}")
    List<MessageSearch> searchByContent(String keyword);
    
    // 기존 메서드 유지 (호환성)
    List<MessageSearch> findByContentContaining(String keyword);
}
