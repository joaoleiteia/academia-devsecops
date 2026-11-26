package pt.academia.devsecops;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Estado de progresso (um só utilizador): JSON opaco guardado numa única linha. */
@Entity
@Table(name = "progress_state")
public class ProgressState {

    public static final long SINGLE_ID = 1L;

    @Id
    private Long id = SINGLE_ID;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(nullable = false)
    private String json = "{}";

    protected ProgressState() {}

    public ProgressState(String json) { this.json = json; }

    public Long getId() { return id; }
    public String getJson() { return json; }
    public void setJson(String json) { this.json = json; }
}
