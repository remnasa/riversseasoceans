from sqlalchemy import make_url

from app.database import database_url


def test_plain_password_round_trips():
    url = database_url("simple")
    assert url.password == "simple"
    assert url.drivername == "postgresql+asyncpg"
    assert (url.username, url.host, url.port, url.database) == (
        "rso_user",
        "localhost",
        5432,
        "rso",
    )


def test_password_with_url_characters_is_escaped():
    # With the old f-string, "@" ended the password early and "/" started the
    # database name, so a strong generated password could break the connection.
    tricky = "p@ss/w:rd#1%?"
    url = database_url(tricky)
    rendered = url.render_as_string(hide_password=False)
    reparsed = make_url(rendered)
    assert reparsed.password == tricky
    assert reparsed.host == "localhost"
    assert reparsed.database == "rso"


def test_password_is_hidden_when_printed():
    assert "secret-value" not in str(database_url("secret-value"))
