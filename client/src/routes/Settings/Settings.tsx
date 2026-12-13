import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TextField,
} from "@material-ui/core";
import { Alert } from "@material-ui/lab";
import * as React from "react";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { StyledTableCell, StyledTableRow } from "../../components/StyledTable";
import {
  activeChartTypes,
  editionYear,
  nominationChartTypes,
  votingChartTypes,
} from "../../config/config";
import { ConstantsPhase } from "../../models/constants.types";
import { Role, User } from "../../models/user.types";
import { updatePhase } from "../../services/api/constantsApi";
import { getAllUsers, updateUserRole } from "../../services/api/usersApi";
import { UserContext } from "../../services/UserContext";
import { isAdmin } from "../../utils/users.utils";

const phaseLabels: Record<ConstantsPhase, string> = {
  NOMINATION: "Nominace",
  VOTING: "Hlasování",
  RESULTS: "Výsledky",
};

const submissionColumns = [
  { phase: "NOMINATION", label: "Nominace", types: nominationChartTypes },
  { phase: "VOTING", label: "Hlasování", types: votingChartTypes },
];

const submissionStatus = (user: User, types: readonly string[]) => {
  if (!user.voteCounts) return "—";

  const count = user.voteCounts.reduce(
    (total, vote) => total + (types.includes(vote.type) ? vote.count : 0),
    0
  );
  return count > 0 ? `Odevzdáno (${count})` : "Bez hlasů";
};

export const Settings: React.FC = () => {
  const { userData, setUserData } = React.useContext(UserContext);
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedPhase, setSelectedPhase] = React.useState<ConstantsPhase>();
  const [phaseStatus, setPhaseStatus] = React.useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const currentPhase = userData?.phase;
  const visibleSubmissionColumns = submissionColumns.filter(
    (column) => currentPhase === "RESULTS" || currentPhase === column.phase
  );

  const handleSavePhase = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !selectedPhase ||
      selectedPhase === currentPhase ||
      phaseStatus === "saving"
    ) {
      return;
    }

    setPhaseStatus("saving");
    try {
      const { phase } = await updatePhase(selectedPhase);
      setUserData((current) =>
        current.user?._id === userData?.user?._id
          ? { ...current, phase }
          : current
      );
      setSelectedPhase(undefined);
      setPhaseStatus("saved");
    } catch (error) {
      setPhaseStatus("error");
    }
  };

  React.useEffect(() => {
    const fetchData = async () => {
      await reloadUsers();
    };

    fetchData();
  }, []);

  const reloadUsers = async () => {
    const allUsers = await getAllUsers(activeChartTypes);

    setUsers(allUsers.data);
    setLoading(false);
  };

  const handleChangeAdminRole = (user: User) => {
    if (user._id && window.confirm("Chcete změnit roli?")) {
      const newRole = isAdmin(user.role)
        ? user.role.filter((r) => r !== Role.ADMIN)
        : [...user.role, Role.ADMIN];

      updateUserRole(user._id, newRole).then(() => reloadUsers());
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const sortedUsers = [...users].sort((a, b) =>
    a.name.localeCompare(b.name, "cs")
  );
  const activeUsers = sortedUsers.filter((user) => user.active !== false);
  const inactiveUsers = sortedUsers.filter((user) => user.active === false);

  return (
    <div>
      <h1>Nastavení</h1>

      <Box mb={4}>
        <form onSubmit={handleSavePhase}>
          <TextField
            id="voting-phase"
            select
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
            label="Fáze ankety"
            variant="outlined"
            size="small"
            value={selectedPhase ?? currentPhase ?? ""}
            disabled={phaseStatus === "saving"}
            onChange={(event) => {
              setSelectedPhase(event.target.value as ConstantsPhase);
              setPhaseStatus("idle");
            }}
          >
            <option value="" disabled>
              Vyberte fázi
            </option>
            {Object.entries(phaseLabels).map(([phase, label]) => (
              <option key={phase} value={phase}>
                {label}
              </option>
            ))}
          </TextField>{" "}
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={
              !selectedPhase ||
              selectedPhase === currentPhase ||
              phaseStatus === "saving"
            }
          >
            {phaseStatus === "saving" ? "Ukládám…" : "Uložit fázi"}
          </Button>
        </form>
        {phaseStatus === "saved" && (
          <Alert severity="success">Fáze ankety byla změněna.</Alert>
        )}
        {phaseStatus === "error" && (
          <Alert severity="error">Fázi ankety se nepodařilo uložit.</Alert>
        )}
      </Box>

      <h2 id="active-users-heading">Aktivní uživatelé</h2>
      <TableContainer component={Paper}>
        <Table aria-labelledby="active-users-heading">
          <TableHead>
            <StyledTableRow>
              <StyledTableCell>Jméno</StyledTableCell>
              <StyledTableCell>Nick</StyledTableCell>
              <StyledTableCell>Email</StyledTableCell>
              <StyledTableCell>Role</StyledTableCell>
              {visibleSubmissionColumns.map((column) => (
                <StyledTableCell key={column.phase}>
                  {column.label} {editionYear}
                </StyledTableCell>
              ))}
              <StyledTableCell>Akce</StyledTableCell>
            </StyledTableRow>
          </TableHead>
          <TableBody>
            {activeUsers.map((user) => (
              <StyledTableRow key={user._id}>
                <StyledTableCell component="th" role="rowheader" scope="row">
                  {user.name}
                </StyledTableCell>
                <StyledTableCell>{user.login}</StyledTableCell>
                <StyledTableCell>{user.email}</StyledTableCell>
                <StyledTableCell>{user.role.join(", ")}</StyledTableCell>
                {visibleSubmissionColumns.map((column) => (
                  <StyledTableCell key={column.phase}>
                    {submissionStatus(user, column.types)}
                  </StyledTableCell>
                ))}
                <StyledTableCell>
                  <Button
                    variant="contained"
                    color={isAdmin(user.role) ? "secondary" : "primary"}
                    size="small"
                    onClick={() => handleChangeAdminRole(user)}
                  >
                    {isAdmin(user.role)
                      ? "Odebrat ADMIN roli"
                      : "Přidat ADMIN roli"}
                  </Button>
                </StyledTableCell>
              </StyledTableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box mt={4}>
        <h2 id="inactive-users-heading">Neaktivní uživatelé</h2>
        <TableContainer component={Paper}>
          <Table aria-labelledby="inactive-users-heading">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell>Jméno</StyledTableCell>
                <StyledTableCell>Nick</StyledTableCell>
                <StyledTableCell>Email</StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {inactiveUsers.map((user) => (
                <StyledTableRow key={user._id}>
                  <StyledTableCell component="th" role="rowheader" scope="row">
                    {user.name}
                  </StyledTableCell>
                  <StyledTableCell>{user.login}</StyledTableCell>
                  <StyledTableCell>{user.email}</StyledTableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </div>
  );
};
