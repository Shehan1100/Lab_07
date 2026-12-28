CREATE USER 'results_app'@'127.0.0.1'

IDENTIFIED BY 'Shehan1234';


GRANT SELECT, INSERT, UPDATE, DELETE

ON icst_results.*
TO 'results_app'@'127.0.0.1';